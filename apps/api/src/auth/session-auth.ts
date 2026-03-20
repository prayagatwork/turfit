import {
  ForbiddenException,
  UnauthorizedException
} from "@nestjs/common";
import { createHmac, timingSafeEqual } from "crypto";

type SessionUser = {
  userId: string;
  role: string;
  email: string;
  fullName: string;
  mobile?: string | null;
};

function getSessionSecret() {
  return process.env.SESSION_SECRET ?? "dev-session-secret-change-me";
}

function fromBase64Url(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

export function verifySessionToken(token: string): SessionUser | null {
  const [payload, signature] = token.split(".");

  if (!payload || !signature) {
    return null;
  }

  const expected = createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    return JSON.parse(fromBase64Url(payload)) as SessionUser;
  } catch {
    return null;
  }
}

export function requireSessionUser(
  request: {
    headers: {
      "x-turf-session"?: string;
    };
    turfUser?: SessionUser;
  },
  role?: string
) {

  const token = request.headers["x-turf-session"];

  if (!token) {
    throw new UnauthorizedException("Missing session");
  }

  const user = verifySessionToken(token);

  if (!user) {
    throw new UnauthorizedException("Invalid session");
  }

  if (role && user.role !== role) {
    throw new ForbiddenException("Forbidden");
  }

  request.turfUser = user;
  return user;
}
