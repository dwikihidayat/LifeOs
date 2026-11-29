import { NextResponse } from "next/server";
import {
  getSidebarConfig,
  saveSidebarConfig,
} from "@/lib/sidebar-store";

export async function GET() {
  try {
    const config = await getSidebarConfig();
    return NextResponse.json({ success: true, data: config });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to get sidebar config" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const config = await saveSidebarConfig(body);
    return NextResponse.json({ success: true, data: config }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to save sidebar config" },
      { status: 400 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const config = await saveSidebarConfig(body);
    return NextResponse.json({ success: true, data: config });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to update sidebar config" },
      { status: 400 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const config = await getSidebarConfig();
    if (body.profile) {
      config.profile = { ...config.profile, ...body.profile };
    }
    if (body.navigation) {
      config.navigation = body.navigation;
    }
    await saveSidebarConfig(config);
    return NextResponse.json({ success: true, data: config });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to patch sidebar config" },
      { status: 400 },
    );
  }
}
