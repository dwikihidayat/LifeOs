import { NextResponse } from "next/server";
import {
  addSidebarItem,
  updateSidebarItem,
  deleteSidebarItem,
  getSidebarConfig,
} from "@/lib/sidebar-store";

export async function GET() {
  try {
    const config = await getSidebarConfig();
    return NextResponse.json({ success: true, data: config.navigation });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to get items" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { groupId, item } = body;
    if (!groupId || !item?.label || !item?.href) {
      return NextResponse.json(
        { success: false, error: "groupId, item.label, and item.href are required" },
        { status: 400 },
      );
    }
    const created = await addSidebarItem(groupId, item);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to add item" },
      { status: 400 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, patch } = body;
    if (!id || !patch) {
      return NextResponse.json(
        { success: false, error: "id and patch are required" },
        { status: 400 },
      );
    }
    const updated = await updateSidebarItem(id, patch);
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to update item" },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Query param 'id' is required" },
        { status: 400 },
      );
    }
    const deleted = await deleteSidebarItem(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: `Item '${id}' not found` },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, message: `Item '${id}' deleted` });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to delete item" },
      { status: 500 },
    );
  }
}
