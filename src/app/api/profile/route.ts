import { NextResponse } from "next/server";
import {
  getProfile,
  updateProfile,
  resetProfile,
} from "@/lib/sidebar-store";

export async function GET() {
  try {
    const profile = await getProfile();
    return NextResponse.json({ success: true, data: profile });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to get profile" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const profile = await updateProfile(body);
    return NextResponse.json({ success: true, data: profile }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to update profile" },
      { status: 400 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const profile = await updateProfile(body);
    return NextResponse.json({ success: true, data: profile });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to update profile" },
      { status: 400 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const profile = await updateProfile(body);
    return NextResponse.json({ success: true, data: profile });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to patch profile" },
      { status: 400 },
    );
  }
}

export async function DELETE() {
  try {
    const profile = await resetProfile();
    return NextResponse.json({ success: true, message: "Profile reset to default", data: profile });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to reset profile" },
      { status: 500 },
    );
  }
}
