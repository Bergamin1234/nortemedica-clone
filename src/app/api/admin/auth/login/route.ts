import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  validateAdminCredentials
} from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const username = String(body.username || "");
    const password = String(body.password || "");

    if (!validateAdminCredentials(username, password)) {
      return NextResponse.json(
        {
          success: false,
          message: "Login ou senha incorretos. Verifique suas credenciais administrativas."
        },
        { status: 401 }
      );
    }

    const token = await createAdminSessionToken(username);
    const response = NextResponse.json({
      success: true,
      user: "nortemedica"
    });

    response.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 // 24h
    });

    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: "Erro ao processar autenticação." },
      { status: 500 }
    );
  }
}
