import { render, screen } from "@testing-library/react-native";
import { CodeInput } from "@/components/CodeInput";
import { ProgressHeader } from "@/components/ProgressHeader";
import { TextField } from "@/components/TextField";
import { PrivacyScreen } from "@/features/settings/PrivacyScreen";
import en from "@/i18n/en.json";
import { serverPlan } from "@/test/fixtures";
import { setupTestI18n } from "@/test/i18nTestSetup";
import { PlanDays } from "../PlanDays";

jest.mock("expo-router", () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));

beforeEach(async () => {
  await setupTestI18n("en");
});

describe("what a screen reader hears", () => {
  it("says which days are done, not just shows a check mark", async () => {
    const plan = serverPlan();
    plan.days[0] = { ...plan.days[0], done: true };
    await render(<PlanDays plan={plan} />);
    expect(screen.getAllByRole("button")[0].props.accessibilityLabel).toMatch(/, Done$/);
    expect(screen.getAllByRole("button")[1].props.accessibilityLabel).not.toMatch(/Done/);
  });

  it("names the progress bar, the code field and a field's error", async () => {
    await render(
      <>
        <ProgressHeader step={2} onBack={() => undefined} />
        <CodeInput value="12" onChange={() => undefined} label="6-digit code" />
        <TextField label="Email" error="Enter a full address" />
      </>,
    );
    expect(screen.getByRole("progressbar").props.accessibilityLabel).toBeTruthy();
    expect(screen.getByLabelText("6-digit code")).toBeTruthy();
    expect(screen.getByLabelText("Email").props.accessibilityHint).toBe("Enter a full address");
  });

  it("gives every privacy section a heading", async () => {
    await render(<PrivacyScreen />);
    for (const heading of [en.about.keepHeading, en.about.noteHeading, en.about.aiHeading, en.about.partnerHeading, en.about.deleteHeading]) {
      expect(screen.getByRole("header", { name: heading })).toBeTruthy();
    }
  });
});
