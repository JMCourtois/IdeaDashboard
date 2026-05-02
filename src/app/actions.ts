"use server";

import { revalidatePath } from "next/cache";
import { sourceIdSchema, type RunSourceResult } from "@/lib/types";
import { routeForSource } from "@/lib/sources/registry";
import { runAndCacheSource } from "@/lib/sources/run-source";

export type RunSourceActionState = RunSourceResult | null;

export async function runSourceFormAction(
  _previousState: RunSourceActionState,
  formData: FormData,
): Promise<RunSourceActionState> {
  const source = sourceIdSchema.parse(formData.get("source"));
  const queryKey = String(formData.get("queryKey") ?? "");
  const result = await runAndCacheSource(source, queryKey);

  revalidatePath(routeForSource(source));
  revalidatePath("/dashboard");
  revalidatePath("/opportunity-dashboard");
  revalidatePath("/idea-ranking");
  revalidatePath("/ideas");

  return result;
}
