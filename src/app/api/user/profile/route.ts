import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/auth";
import { updateUserProfile, getUserProfile, UserUpdateData } from "@/lib/auth/user-service";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Read-only: defaults are already set at sign-up and sign-in.
    const user = await getUserProfile(session.user.email);

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    // Don't return the password
    const { password, ...userWithoutPassword } = user;

    // Tells the settings screen whether to show "Set" or "Change" password.
    return NextResponse.json({ ...userWithoutPassword, hasPassword: !!password });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();
    const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
    const name = str(data.name);
    const image = str(data.image);
    const phone = str(data.phone);
    const bio = str(data.bio);

    if (name.length > 100 || bio.length > 500 || phone.length > 30 || image.length > 2000) {
      return NextResponse.json({ message: "One of the fields is too long" }, { status: 400 });
    }
    if (phone && !/^[+\d\s()-]+$/.test(phone)) {
      return NextResponse.json({ message: "Phone may only contain digits, spaces and + ( ) -" }, { status: 400 });
    }
    // Only https image URLs (Cloudinary uploads, Google/Facebook avatars); blocks javascript:/data: payloads.
    if (image && !/^https:\/\/[^\s"'<>]+$/.test(image)) {
      return NextResponse.json({ message: "Invalid image URL" }, { status: 400 });
    }

    const updateData: UserUpdateData = {};
    if (name) updateData.name = name;
    if (image) updateData.image = image;
    if (phone) updateData.phone = phone;
    if (bio) updateData.bio = bio;
    // Exam date is editable from the dashboard; "" clears it.
    if ("examDate" in data) {
      const examDate = str(data.examDate);
      if (examDate && (!/^\d{4}-\d{2}-\d{2}$/.test(examDate) || Number.isNaN(Date.parse(examDate)))) {
        return NextResponse.json({ message: "Invalid exam date" }, { status: 400 });
      }
      updateData["onboardingData.examDate"] = examDate;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ message: "No data to update" }, { status: 400 });
    }

    const result = await updateUserProfile(session.user.email, updateData);

    if (result.matchedCount === 0) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Profile updated successfully", user: updateData });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

