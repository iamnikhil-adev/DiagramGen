# DiagramGen

**Live demo: https://diagramgen-beta.vercel.app**

Built with Next.js, React, Tailwind, Three.js (react-three-fiber), Motion, Mermaid and DOMPurify. The models come from the free Gemini and Groq APIs.

Describe a flow, a data model or a drawing (like an animal cell) in plain English, or drop in CSV files. Get an editable diagram you can export as SVG or PNG.

- **Flows, sequences, data models:** the model writes Mermaid code, the browser renders it.
- **Drawings:** the model writes a labeled SVG. It tags each part, and the page draws the leader lines.
- **Self-checking drawings:** after the model answers, the page measures the drawing. Parts on top of each other, parts too small to see, labels printed over each other or placed on the picture all trigger an automatic fix request (up to two). Cell, plant cell, heart, eye and body requests start from the closest hand-built reference drawing. Labels are placed by the page in tidy columns beside the drawing, so lines never cross, and parts get soft shadows for a finished look.
- **CSV mode:** columns are profiled in your browser. Only column names and statistics are sent to the model.
- **Showcase:** nine saved diagrams open instantly with no model call, so the site still looks good when a free quota runs out.
- **Follow-up changes:** type "add a refund step" under a diagram and the model updates it. One click undoes the last change.
- **Saved diagrams:** sign in to keep diagrams, rename them, and share any of them with a public link that you can turn off again.
- **Light and dark mode.**

## Dashboard Preview

<p align="center">
  <img
    src="docs/images/dashboard.png"
    alt="DiagramGen dashboard"
    width="100%"
  />
</p>

## Run it

```
npm install
npm run dev
```

Create `.env.local` with at least one free key. Gemini is tried first, then Groq:

```
GEMINI_API_KEY=...   # https://aistudio.google.com/apikey
GROQ_API_KEY=...     # https://console.groq.com/keys
```

With no key the app runs in demo mode: a plain flowchart built from your words, no AI.

Optional: `GEMINI_MODEL` (a comma list, tried in order: default `gemini-flash-lite-latest,gemini-flash-latest`: the lite model is listed first because it answers fast and rarely overloads), `GROQ_MODEL` (vendors retire model names, so they live in env vars) and `DAILY_LIMIT` (site-wide requests per day, default 400; a hard drawing can use up to 3 model calls because of the automatic fixes).

Order of attempts: each Gemini model, then Groq. Each is tried once, so an overloaded model costs a second or two, not a wait. Groq's free tier allows only 8,000 tokens a minute, so it gets a shorter prompt and works as a last resort.

### Accounts and saved diagrams

Optional. Without these settings everything else still works.

1. Create a [Neon](https://neon.com) project and turn on Neon Auth. Set `NEON_AUTH_BASE_URL` to its Auth URL and `NEON_AUTH_COOKIE_SECRET` to 32 or more random characters.
2. Run `db/schema.sql` on the project's database and set `DATABASE_URL` to its pooled connection string. A role that can only read and write those two tables is enough.
3. In Neon Auth, add the site's address to the trusted domains. Password reset links only work for trusted addresses.

## Test

```
npm test
```

Covers the CSV reader (quoted commas, Windows line endings, `;` and tab separators, no row values in the schema sent to the model). It also covers the science diagrams, the messages sent to the model and the request checks on the API.

## Deploy

Push to GitHub, import the repo in Vercel, add the same environment variables there. `.env.local` is not uploaded.

## Known limits

- Usage limits are counted in the database (`DATABASE_URL`). Without one, or while it is unreachable, each server counts in its own memory.
- An account can hold up to 200 diagrams. The detailed heart illustration can be saved, but it is too large for follow-up changes.
- Free-tier models are sometimes overloaded or slow. Each model is tried once and the next one takes over, so a hard drawing can take 10 to 20 seconds with its automatic fixes.
- Drawings are only as good as the model. Keep the showcase for the best work.

## Science explorer

The Explore science section contains original simplified 2D schematics for animal cells, simple circuits, atomic structure and Earth layers. Select parts from the diagram or the parts list, isolate a part, hide labels, zoom, and export SVG or PNG. The diagrams are conceptual and are not expert reviewed or drawn to scale. The existing prompt and CSV workspace supports custom requests. Generated diagrams require scientific review and do not have automatic part segmentation.

The Earth layers topic includes an original schematic 3D cutaway using Three.js. Drag to rotate, scroll or pinch to zoom, select or hide layers, isolate a selection, or restore the model. Other topics show an unavailable message in 3D. Rendering requires WebGL. Raster-image segmentation is not included. The heart showcase is an adapted illustration by ZooFari and Rehua from Wikimedia Commons, licensed CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:Heart_diagram_(en).svg; https://creativecommons.org/licenses/by-sa/3.0/). Its labels can be toggled or edited in source; independent heart-part isolation is not implemented. Existing checks do not establish anatomical accuracy.

**Wikimedia heart asset license:** The adapted heart SVG is separately licensed under CC BY-SA 3.0; the repository's ISC license does not replace that license. The illustration was adapted for label controls. When sharing the illustration or an adaptation, retain attribution to ZooFari and Rehua, link to the source and license, indicate changes, and distribute adaptations of the illustration under the same CC BY-SA license. See the license for its complete terms.

The topic records in `lib/science.ts` include subject, suggested grade range, objective, part explanations and links to educational sources. Curriculum mapping, comprehensive syllabus coverage, localization, and independently reviewed content remain future work.

To run on another device on the same trusted Wi-Fi, run `npm run dev -- --hostname 0.0.0.0` and open `http://<computer-ip>:3000` on the phone. Network firewalls may need to allow the connection. API keys stay in `.env.local`, never in `.env.example`.

## Interactive diagram examples

In the existing result viewer, explicitly tagged SVG parts can be dragged, moved using buttons, and restored. SVG and PNG exports preserve their moved positions. The assembled labels and connectors are hidden after movement until the parts are restored. Tagged shapes may still be incomplete or scientifically inaccurate; this is not automatic image segmentation.

Exact searches for “human heart”, “water molecule”, “simple circuit”, and “layers of Earth” open the corresponding showcase example. The water molecule is an original, not-to-scale schematic of the composition and bonds in [PubChem CID 962](https://pubchem.ncbi.nlm.nih.gov/compound/962). The circuit and Earth examples are original schematics informed by OpenStax and NASA respectively; they are not imported datasets and are not expert reviewed.

The heart's **3D heart** tab uses the BodyParts3D 4.0 subset prepared by OrganUI, bundled locally in `public/models/bodyparts3d`. Credit: BodyParts3D, © The Database Center for Life Science, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the bundled attribution and manifest, the [original model](https://github.com/organui/heart-3d), and the [dataset license](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html). The model was checked against the published SHA-256. Its eleven named groups can be selected, moved with buttons, hidden, isolated and restored. Ventricular cavity surfaces represent spaces rather than muscles; ventricular walls are combined, and valves and several vessels are missing. OrganUI reports that expert anatomy review is pending. It is a reference model, not a segmentation of the detailed 2D heart. WebGL is required.

Z-Anatomy and additional datasets for biology, physics, chemistry, and Earth science have not yet been integrated. The full Z-Anatomy archive requires conversion and individual asset/license checks. The existing 2D heart cutaway remains a separately attributed illustration and its parts cannot be moved independently.

The heart showcase opens a WebP conversion of the “Internal Structures of the Heart” illustration, Figure 19.9 from OpenStax *Anatomy and Physiology* (first edition), copyright Rice University, OpenStax, CC BY 4.0: https://openstax.org/books/anatomy-and-physiology/pages/19-1-heart-anatomy. The illustration content is unchanged. The textbook image is a single raster image and is not separable. It provides zoom and source-checked descriptions; the separately sourced 3D model provides movement for its available structures. The textbook image and the 3D model are different representations.

## Security and performance notes

DiagramGen is intentionally public: accounts are optional (email and password, or Google, through Neon Auth at `/login`) and are only needed to save and share diagrams. Each saved diagram can be read and changed only by its owner, unless they turn on its share link. Provider keys stay on the server. The generation API rejects cross-site browser requests and limits request bodies to 128 KiB. This does not authenticate direct API clients: configure access controls at the hosting layer before exposing paid quotas. The daily and per-address limits are shared by all servers when a database is set up, addresses are stored only as keyed hashes, and forwarded IP headers are only trustworthy behind a correctly configured proxy. Origin checking requires the externally visible scheme and host to match the request URL passed to Next.js; verify reverse-proxy configuration.

The heart textbook illustration is converted from a 777,730-byte JPEG to a 180,990-byte WebP at the same dimensions, a 76.7% reduction. Local production-server requests on the development machine were 19–35 ms for the original and 11–19 ms for WebP over three requests each; these small samples are not representative network benchmarks. Generation can be cancelled; cancellation is best effort and depends on the hosting platform propagating the client disconnect. No generation-speed improvement is claimed.

## License

[ISC](LICENSE), copyright Aryan Bundela and Nikhil Chandwani. The heart illustrations and the 3D heart model keep their own licenses, described above.
