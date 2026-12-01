import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/authOption/authOption";
import UserInfo from "@/app/models/UserInfo";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;

    if (!email) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await mongoose.connect(process.env.MONGO_URL);

    const userInfo = await UserInfo.findOne({ email }).select("admin").lean();

    return Response.json({ admin: userInfo?.admin === true });
  } catch (error) {
    console.error("User role GET error:", error);
    return Response.json(
      { error: "Unable to determine user role" },
      { status: 500 }
    );
  }
}
