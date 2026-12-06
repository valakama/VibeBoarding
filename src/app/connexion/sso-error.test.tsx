import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SsoErrorNotice } from "./sso-error";

afterEach(cleanup);

describe("SsoErrorNotice : refus de la connexion Google", () => {
  it("adresse inconnue : alerte « Pas d'inscription libre »", () => {
    render(<SsoErrorNotice code="signup_disabled" />);

    expect(screen.getByRole("alert")).toHaveTextContent(/Pas d'inscription libre/);
  });

  it("sans erreur : rien n'est affiché", () => {
    const { container } = render(<SsoErrorNotice code={undefined} />);

    expect(container).toBeEmptyDOMElement();
  });
});
