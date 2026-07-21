export enum BeyondXService {
  BrandingIdentity = "Branding & Identity",
  DigitalMarketing = "Digital Marketing",
  SoftwareDevelopment = "Software Development",
  UiUxDesign = "UI/UX Design",
  EventManagement = "Event Management & Activation",
  CreativeCampaignContent = "Creative Campaign Content",
}

export enum BudgetRange {
  From5kTo15k = "$5k - $15k",
  From15kTo30k = "$15k - $30k",
  From30kTo50k = "$30k - $50k",
  Above50k = "$50k+",
}

export const BEYOND_X_SERVICES = Object.values(BeyondXService);
export const BUDGET_RANGES = Object.values(BudgetRange);
