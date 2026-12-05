// Encode les images PNG en MP4 (H.264) et en GIF, avec AVFoundation et ImageIO.
import AVFoundation
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
let framesDir = args[1], mp4Path = args[2], gifPath = args[3]
let gifFrom = Int(args[4])!, gifTo = Int(args[5])!
let fps: Int32 = 25

let files = try FileManager.default.contentsOfDirectory(atPath: framesDir).filter { $0.hasSuffix(".png") }.sorted()

func load(_ name: String) -> CGImage {
    let url = URL(fileURLWithPath: framesDir).appendingPathComponent(name)
    let src = CGImageSourceCreateWithURL(url as CFURL, nil)!
    return CGImageSourceCreateImageAtIndex(src, 0, nil)!
}

let first = load(files[0])
let W = first.width, H = first.height

// ---- MP4 ----
try? FileManager.default.removeItem(atPath: mp4Path)
let writer = try AVAssetWriter(outputURL: URL(fileURLWithPath: mp4Path), fileType: .mp4)
let settings: [String: Any] = [
    AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
    AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 2_000_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
                                      AVVideoMaxKeyFrameIntervalKey: 50],
]
let input = AVAssetWriterInput(mediaType: .video, outputSettings: settings)
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H,
])
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)
let cs = CGColorSpaceCreateDeviceRGB()
for (i, f) in files.enumerated() {
    while !input.isReadyForMoreMediaData { usleep(2000) }
    var pb: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
    let buf = pb!
    CVPixelBufferLockBaseAddress(buf, [])
    let ctx = CGContext(data: CVPixelBufferGetBaseAddress(buf), width: W, height: H, bitsPerComponent: 8,
                        bytesPerRow: CVPixelBufferGetBytesPerRow(buf), space: cs,
                        bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
    ctx.draw(load(f), in: CGRect(x: 0, y: 0, width: W, height: H))
    CVPixelBufferUnlockBaseAddress(buf, [])
    adaptor.append(buf, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: fps))
}
input.markAsFinished()
let sem = DispatchSemaphore(value: 0)
writer.finishWriting { sem.signal() }
sem.wait()
print("mp4", writer.status == .completed ? "ok" : "erreur \(String(describing: writer.error))")

// ---- GIF (640x360, 12,5 i/s) ----
let gw = 640, gh = 360
let sel = Array(files[gifFrom..<min(gifTo, files.count)]).enumerated().filter { $0.offset % 2 == 0 }.map { $0.element }
let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: gifPath) as CFURL, UTType.gif.identifier as CFString, sel.count, nil)!
CGImageDestinationSetProperties(dest, [kCGImagePropertyGIFDictionary: [kCGImagePropertyGIFLoopCount: 0]] as CFDictionary)
let frameProps = [kCGImagePropertyGIFDictionary: [kCGImagePropertyGIFDelayTime: 0.08, kCGImagePropertyGIFUnclampedDelayTime: 0.08]] as CFDictionary
for f in sel {
    let ctx = CGContext(data: nil, width: gw, height: gh, bitsPerComponent: 8, bytesPerRow: 0, space: cs,
                        bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    ctx.interpolationQuality = .high
    ctx.draw(load(f), in: CGRect(x: 0, y: 0, width: gw, height: gh))
    CGImageDestinationAddImage(dest, ctx.makeImage()!, frameProps)
}
print("gif", CGImageDestinationFinalize(dest) ? "ok" : "erreur", sel.count, "images")
