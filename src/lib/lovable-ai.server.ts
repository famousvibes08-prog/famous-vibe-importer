import { streamResponse } from "@lovable.dev/ai-gateway";

export function streamQualityAssessment(imageDataUrl: string) {
  return streamResponse({
    model: "openai/gpt-6-astra",
    instructions:
      "Inspect a contact sheet of three frames from a FamousVibe upload. Judge safety and visible production quality only; do not infer safety from creator identity. Evaluate sharpness, exposure, framing, stability, and visible artifacts. The frames are a contact sheet and may be reduced in size, so do not penalize the original for contact-sheet scaling. Use excellent for polished, crisp, well-lit, intentional framing (5 stars); good for clearly watchable video with no meaningful flaws (4 stars); fair for usable but noticeably uneven quality (3 stars); poor for severely blurry, badly exposed, or poorly composed video (2 stars). Unsafe content is always unsafe and receives 1 star. If the video is safe and looks good, choose good or excellent, never fair or poor. Give one short, constructive sentence to the creator.",
    input: [
      {
        role: "user",
        content: [
          { type: "input_text", text: "Assess this FamousVibe upload's safety and visual quality." },
          { type: "input_image", image_url: imageDataUrl, detail: "high" },
        ],
      },
    ],
    reasoning: { effort: "low" },
    text: {
      format: {
        type: "json_schema",
        name: "famousvibe_video_quality_verdict",
        strict: true,
        schema: {
          type: "object",
          properties: {
            safe: { type: "boolean" },
            qualityBand: { type: "string", enum: ["excellent", "good", "fair", "poor"] },
            reason: { type: "string" },
          },
          required: ["safe", "qualityBand", "reason"],
          additionalProperties: false,
        },
      },
    },
  });
}
