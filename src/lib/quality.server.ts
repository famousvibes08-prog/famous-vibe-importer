import { GatewayError } from "@lovable.dev/ai-gateway";
import { z } from "zod";

import { streamQualityAssessment } from "./lovable-ai.server";
import { scoreQuality } from "./quality-score";

export type QualityVerdict = { safe: boolean; stars: number; reason: string };

const verdictSchema = z.object({
  safe: z.boolean(),
  qualityBand: z.enum(["excellent", "good", "fair", "poor"]),
  reason: z.string(),
});

function parseImageDataUrl(dataUrl: string) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  const mediaType = match?.[1];
  const base64 = match?.[2];
  if (!mediaType || !base64) throw new Error("Frame must be a base64 image data URL");
  return { mediaType, base64 };
}

export async function runQualityCheck(imageDataUrl: string): Promise<QualityVerdict> {
  parseImageDataUrl(imageDataUrl);

  try {
    const stream = await streamQualityAssessment(imageDataUrl);
    const output: string[] = [];

    for await (const event of stream) {
      if (event.type === "response.output_text.delta") output.push(event.delta);
      if (event.type === "response.failed") {
        throw new Error("The AI could not finish the quality check");
      }
    }

    const parsed = verdictSchema.parse(JSON.parse(output.join("")));
    return {
      safe: parsed.safe,
      stars: scoreQuality(parsed.safe, parsed.qualityBand),
      reason: parsed.reason.trim().slice(0, 140),
    };
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("[quality] AI request failed", {
        code: error.code,
        httpStatus: error.httpStatus,
        ids: error.ids,
      });
      throw new Error("The AI quality check could not finish. Please try again.");
    }
    if (error instanceof z.ZodError || error instanceof SyntaxError) {
      throw new Error("The AI returned an unreadable quality result. Please try again.");
    }
    throw error;
  }
}