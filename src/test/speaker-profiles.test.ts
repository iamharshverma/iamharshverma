import { describe, expect, it } from "vitest";
import { speakerProfiles } from "@/data/speaker-profiles";

describe("Listed speaker platform profiles", () => {
  it("lists three bureau and directory listings for the speaking page row", () => {
    expect(speakerProfiles.map(profile => profile.domain)).toEqual([
      "champions-speakers.co.uk",
      "allamericanspeakers.com",
      "cyber-security-speakers.com",
    ]);
  });

  it("links The Cyber Security Speakers Agency profile with its own logo and description", () => {
    const entry = speakerProfiles.find(profile => profile.name === "The Cyber Security Speakers Agency");
    expect(entry?.href).toBe("https://cyber-security-speakers.com/speaker/harsh-verma");
    expect(entry?.label).toBe("Cybersecurity speaker agency");
    expect(entry?.logo).toBe("/__l5e/assets-v1/b0967df1-874a-4e22-b0a3-6194c93e505c/cyber-security-speakers-logo.webp");
    expect(entry?.description).toContain("Cyber Security Speakers Agency");
  });

  it("gives every listing a distinct logo and profile destination", () => {
    expect(new Set(speakerProfiles.map(profile => profile.logo)).size).toBe(speakerProfiles.length);
    expect(new Set(speakerProfiles.map(profile => profile.href)).size).toBe(speakerProfiles.length);
    for (const profile of speakerProfiles) {
      expect(profile.name).toBeTruthy();
      expect(profile.description).toBeTruthy();
    }
  });
});
