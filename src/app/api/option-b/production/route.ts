import { recordOptionBProduction } from "@/lib/mysql-option-b";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (
      typeof body !== "object" ||
      body === null ||
      !("productCode" in body) ||
      !("outputQuantity" in body) ||
      typeof body.productCode !== "string" ||
      typeof body.outputQuantity !== "number"
    ) {
      return Response.json({ error: "Provide a product code and numeric output quantity." }, { status: 400 });
    }

    const createdBy = "createdBy" in body && typeof body.createdBy === "string" ? body.createdBy : "Dino";
    const notes = "notes" in body && typeof body.notes === "string" ? body.notes : undefined;
    const result = await recordOptionBProduction({
      productCode: body.productCode,
      outputQuantity: body.outputQuantity,
      createdBy,
      notes,
    });
    return Response.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to record this Option B production run.";
    return Response.json({ error: message }, { status: 400 });
  }
}
