"use server";

import { submitContact } from "./contact";

export type JoinState = { status: "idle" | "success" | "error"; error?: "email" | "other" };

const TOPICS = {
  Community: "Inscription à la communauté 4Lab : prévenir à l'ouverture, le 13 janvier 2027.",
  Newsletter: "Inscription à la newsletter The Second Look : ajouter cette adresse à la liste.",
};

/** Une inscription passe par les memes canaux qu'une demande de contact : email, webhook, fichier local. */
async function signUp(topic: keyof typeof TOPICS, form: FormData): Promise<JoinState> {
  const request = new FormData();
  request.set("name", topic);
  request.set("email", String(form.get("email") ?? ""));
  request.set("website", String(form.get("website") ?? ""));
  request.set("projectType", topic);
  request.set("message", TOPICS[topic]);
  request.set("consent", "on");
  const result = await submitContact({ status: "idle" }, request);
  if (result.status === "success") return { status: "success" };
  return { status: "error", error: result.errors?.email ? "email" : "other" };
}

export async function joinCommunity(_previous: JoinState, form: FormData) {
  return signUp("Community", form);
}
export async function joinNewsletter(_previous: JoinState, form: FormData) {
  return signUp("Newsletter", form);
}
