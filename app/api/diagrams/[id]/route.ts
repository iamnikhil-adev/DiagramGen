import { asUser, fail, readFields } from "@/lib/diagram-api";
import { isId } from "@/lib/diagram-input";
import { deleteDiagram, getDiagram, updateDiagram } from "@/lib/diagrams";

type Context = { params: Promise<{ id: string }> };

const missing = () => fail("That diagram doesn’t exist any more.", 404);

export const GET = (req: Request, { params }: Context) =>
  asUser(req, async (userId) => {
    const { id } = await params;
    const found = isId(id) ? await getDiagram(userId, id) : null;
    return found ? Response.json(found) : missing();
  });

export const PATCH = (req: Request, { params }: Context) =>
  asUser(req, async (userId) => {
    const { id } = await params;
    if (!isId(id)) return missing();
    const fields = await readFields(req);
    if (fields instanceof Response) return fields;
    const saved = await updateDiagram(userId, id, fields);
    return saved ? Response.json(saved) : missing();
  });

export const DELETE = (req: Request, { params }: Context) =>
  asUser(req, async (userId) => {
    const { id } = await params;
    return isId(id) && (await deleteDiagram(userId, id)) ? new Response(null, { status: 204 }) : missing();
  });
