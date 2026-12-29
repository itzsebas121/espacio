"use server";

import { revalidatePath } from "next/cache";
import { requireUserId } from "./session";
import { issueToken, revokeToken } from "./core/tokens";

export async function createApiToken(name: string) {
  const token = await issueToken(await requireUserId(), name);
  revalidatePath("/conexiones");
  return token;
}

export async function deleteApiToken(id: string) {
  await revokeToken(await requireUserId(), id);
  revalidatePath("/conexiones");
}
