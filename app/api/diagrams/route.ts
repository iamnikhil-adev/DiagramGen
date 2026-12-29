import { asUser, fail, readFields } from "@/lib/diagram-api";
import { MAX_SAVED } from "@/lib/diagram-input";
import { createDiagram } from "@/lib/diagrams";

export const POST = (req: Request) =>
  asUser(req, async (userId) => {
    const fields = await readFields(req);
    if (fields instanceof Response) return fields;
    const { title, prompt = "", code } = fields;
    if (!title || !code) return fail("Send a name and a diagram.", 400);
    const saved = await createDiagram(userId, { title, prompt, code });
    return saved ? Response.json(saved, { status: 201 }) : fail(`You can save up to ${MAX_SAVED} diagrams. Delete one to make room.`, 409);
  });
