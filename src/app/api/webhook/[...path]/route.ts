import { NextRequest, NextResponse } from "next/server";

const N8N_BASE = "http://localhost:5678/webhook";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const target = `${N8N_BASE}/${path.join("/")}`;
    const contentType = req.headers.get("content-type") || "";

    let fetchOptions: RequestInit;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      fetchOptions = { method: "POST", body: formData };
    } else {
      const body = await req.text();
      fetchOptions = {
        method: "POST",
        headers: { "Content-Type": contentType },
        body,
      };
    }

    const res = await fetch(target, fetchOptions);
    const text = await res.text();

    try {
      return NextResponse.json(JSON.parse(text), { status: res.status });
    } catch {
      return NextResponse.json(
        { status: "success", message: text },
        { status: res.status }
      );
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { status: "error", message: `Cannot connect to n8n: ${message}` },
      { status: 502 }
    );
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const search = req.nextUrl.searchParams.toString();
    const target = `${N8N_BASE}/${path.join("/")}${search ? `?${search}` : ""}`;

    const res = await fetch(target);
    const text = await res.text();

    try {
      return NextResponse.json(JSON.parse(text), { status: res.status });
    } catch {
      return NextResponse.json(
        { status: "not_found", message: text },
        { status: res.status }
      );
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { status: "error", message: `Cannot connect to n8n: ${message}` },
      { status: 502 }
    );
  }
}
