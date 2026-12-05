# Déploiement sur le NAS

L'app tourne en Docker sur le NAS d'Arnaud (UGOS), derrière un tunnel Cloudflare :

```
Internet ─▶ Cloudflare ─▶ tunnel (cloudflared, réseau Docker `tunnel`) ─▶ vibeboarding:3000 ─▶ db:5432
                                                                         cron ──(9 h)──▶ vibeboarding:3000/api/cron/reminders
```

- **URL publique** : <https://viboarding.arnaud-fievet.fr> (HTTPS assuré par Cloudflare).
- **Aucun port ouvert sur la box.** L'app n'est publiée que sur `127.0.0.1:3000` du NAS (diagnostic) ; la base n'est pas publiée sur le NAS (accès par `docker compose exec db psql`).
- Les noms internes restent `vibeboarding` (service, conteneurs, image) ; seule l'URL dit « viboarding ».

## Services (`docker-compose.yml`)

| Service | Rôle | Démarré par `up` |
|---|---|---|
| `vibeboarding` | app Next (image `standalone`), sonde `/health` (vérifie la base : 503 `db_unreachable` si elle ne répond pas) | oui |
| `db` | Postgres 17, volume `db-data` | oui |
| `cron` | appelle `GET /api/cron/reminders` chaque jour à 9 h (heure de Paris) | oui |
| `migrate` | `drizzle-kit` et `tsx` (étage `builder` du Dockerfile) : schéma et seed | non (profil `tools`) |

Dans les conteneurs, `DATABASE_URL` est imposé par le compose (`…@db:5432/…`) : celui du `.env` (`localhost`, pour `pnpm dev`) n'y est pas utilisé.

## Premier déploiement

Sur le NAS, en SSH :

```bash
cd /volume1/docker
git clone https://github.com/valakama/VibeBoarding.git vibeboarding
cd vibeboarding
cp .env.example .env && chmod 600 .env   # puis le remplir (voir « Variables »)
```

Créer `docker-compose.override.yml` (propre au NAS, **jamais commité**, chargé automatiquement par `docker compose`) :

```yaml
services:
  vibeboarding:
    ports: !override
      - "127.0.0.1:3000:3000"   # diagnostic en SSH ; le trafic public passe par le tunnel
    networks: [default, tunnel] # default : sans lui, l'app ne joint plus `db`
    mem_limit: 512m
  db:
    ports: !reset []            # 5432 déjà pris par le Postgres d'UGOS ; inutile sur le NAS

networks:
  tunnel:
    external: true              # réseau du conteneur cloudflared
```

Puis construire (`--profile tools` : sinon `migrate` n'est pas construit), créer la base et démarrer :

```bash
docker compose --profile tools build
docker compose run --rm migrate sh -c "pnpm db:push && pnpm db:seed"
docker compose up -d --wait
curl -s http://127.0.0.1:3000/health
```

Côté Cloudflare Zero Trust, le tunnel existant porte le public hostname `viboarding.arnaud-fievet.fr` → `http://vibeboarding:3000`.

## Variables (`.env` du NAS)

| Variable | Valeur sur le NAS |
|---|---|
| `APP_URL` | `https://viboarding.arnaud-fievet.fr` (liens des e-mails, images de Bado) |
| `BETTER_AUTH_URL` | `https://viboarding.arnaud-fievet.fr` |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32` |
| `CRON_SECRET` | `openssl rand -base64 32` (lu par l'app **et** le service `cron`) |
| `POSTGRES_PASSWORD` | `openssl rand -hex 24` ; à fixer **avant** le premier `up` (Postgres ne le lit qu'à la création du volume) |
| `DEMO_MODE` | `true` (sélecteur de personas pour le jury) |
| `DEMO_ACCESS_KEY` | facultative (#71) : si définie, `/demo/login` exige `?cle=<valeur>` une première fois ; vide = sélecteur ouvert à tous |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | clé Claude (#38) |
| `GENERATION_USE_FALLBACK` | `true` seulement sans clé Claude : parcours de repli sans IA |
| `RESEND_API_KEY`, `EMAIL_FROM` | Resend (#39) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | client OAuth Google (#40) |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | vides tant que le SSO Microsoft (#34) n'est pas fait |
| `VIBEBOARDING_PORT` | inutile sur le NAS : l'override publie `127.0.0.1:3000` |
| `DATABASE_URL`, `PORT` | inutiles sur le NAS : imposés par le compose |

Les secrets sont générés sur le NAS et ne passent ni par le dépôt ni par le chat.

### OAuth Google (#40, #31)

- Origine JavaScript autorisée : `https://viboarding.arnaud-fievet.fr`
- URI de redirection autorisée : `https://viboarding.arnaud-fievet.fr/api/auth/callback/google` (et `http://localhost:3000/api/auth/callback/google` en local)

## Mettre à jour

```bash
cd /volume1/docker/vibeboarding
git pull
docker compose --profile tools build
docker compose up -d --wait
docker compose run --rm migrate pnpm db:push   # seulement si le schéma a changé
```

## Remise à zéro avant la démo

Vide la base puis rejoue schéma et seed, sans arrêter l'app :

```bash
docker compose exec -T db psql -U vibeboarding -d vibeboarding -q -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
docker compose run --rm migrate sh -c "pnpm exec drizzle-kit push --force && pnpm db:seed"
```

Les sessions ouvertes sont perdues : se reconnecter par `/demo/login`.

## Relances (cron)

Le service `cron` (alpine, `crond` de busybox) appelle chaque jour à 9 h, heure de Paris :

```
GET http://vibeboarding:3000/api/cron/reminders
Authorization: Bearer $CRON_SECRET
```

- Lancer à la main : `docker compose exec cron relances`
- Voir les passages : `docker compose logs cron`
- Tant que #25 n'est pas fusionné, la route répond `404` : c'est attendu.
- Après un changement de `CRON_SECRET` : `docker compose up -d cron` (le secret est écrit au démarrage du conteneur).

## En local

`docker compose up` fait tourner la même pile qu'en production (sans l'override du NAS) :

```bash
docker compose --profile tools build
docker compose run --rm migrate sh -c "pnpm db:push && pnpm db:seed"   # base vide uniquement
docker compose up -d --wait   # http://localhost:3000
```

`pnpm db:up` ne démarre que `db`, pour `pnpm dev`.

## Diagnostic

| Symptôme | Piste |
|---|---|
| 502 / 1033 côté Cloudflare | `docker compose ps` ; l'app est-elle sur le réseau `tunnel` ? (`docker network inspect tunnel`) |
| App `unhealthy`, `/health` en 503 `db_unreachable` | la base ne répond pas : `docker compose ps db`, `docker compose logs db`, puis les lignes ci-dessous |
| L'app ne démarre pas, erreur de connexion à la base | l'override liste-t-il `default` dans `networks` ? |
| `getaddrinfo ENOTFOUND db`, `docker inspect vibeboarding-db` montre `Networks: {}` | port publié de `db` déjà pris (`address already in use`) : `ports: !reset []` pour `db` dans l'override, puis `docker compose down && docker compose up -d` |
| `drizzle-kit push` échoue sans message | tester la connexion depuis `migrate` (commande ci-dessous) : le vrai message s'affiche |
| `password authentication failed` | `POSTGRES_PASSWORD` changé après la création du volume : remettre l'ancien, ou `docker compose down -v` (efface la base) |
| Relances refusées (`401`/`403`) | `CRON_SECRET` différent entre l'app et `cron` : `docker compose up -d` |

Test de connexion à la base depuis `migrate` :

```bash
docker compose run --rm migrate node -e "require('postgres').default(process.env.DATABASE_URL)\`select 1\`.then(()=>{console.log('connexion OK');process.exit(0)},e=>{console.error(e.message);process.exit(1)})"
```
