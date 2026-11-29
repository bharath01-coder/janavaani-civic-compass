import { describe, expect, it } from "vitest";

import {
  classifyCivicRequest,
  createTrackingId,
  extractLocation,
  getUrgency,
} from "@/lib/janavaani";

describe("Janavaani civic routing", () => {
  it("routes streetlights to APSPDCL and helpline 1912", () => {
    const channel = classifyCivicRequest("Streetlight not working near Gandhi Road");

    expect(channel.department).toBe("APSPDCL / Municipal Electrical Wing");
    expect(channel.helpline).toBe("1912");
    expect(channel.portal).toBe("https://www.apspdcl.in/ConsumerDashboard/CccLodgeComplaint.jsp");
  });

  it("routes drainage and road issues to CDMA and helpline 1902", () => {
    const channel = classifyCivicRequest("Overflowing drainage in our street");

    expect(channel.department).toBe("Municipal / Panchayat Engineering & Sanitation (CDMA)");
    expect(channel.helpline).toBe("1902");
    expect(channel.portal).toBe("https://cdma.ap.gov.in/services/grievances/");
  });

  it("routes drinking-water requests to AP PGRS and helpline 1902", () => {
    const channel = classifyCivicRequest("Water pipe leaking near Gandhi Road");

    expect(channel.department).toBe("AP PGRS (Meekosam / Spandana)");
    expect(channel.helpline).toBe("1902");
    expect(channel.portal).toBe("https://meekosam.ap.gov.in");
  });

  it("routes scheme questions to AP Seva without inventing a helpline", () => {
    const channel = classifyCivicRequest("How to check government welfare schemes?");

    expect(channel.department).toBe("AP Seva / Grama Ward Sachivalayam");
    expect(channel.portal).toBe("https://apseva.ap.gov.in/");
    expect(channel.helpline).toBeUndefined();
  });

  it("extracts a named location and falls back when none is given", () => {
    expect(extractLocation("Streetlight not working near Gandhi Road")).toBe("Gandhi Road");
    expect(extractLocation("Water pipe leaking in our street")).toBe("Local Ward / Mandal");
    expect(extractLocation("గాంధీ రోడ్ దగ్గర వీధి దీపం పని చేయడం లేదు")).toBe("గాంధీ రోడ్");
  });

  it("marks dangerous reports as high urgency and creates a readable reference", () => {
    expect(getUrgency("Electric wire sparking near school", "Moderate")).toBe("High");
    expect(createTrackingId(0.823, new Date("2026-04-15T00:00:00Z"))).toBe("#JV-2026-840");
  });
});
