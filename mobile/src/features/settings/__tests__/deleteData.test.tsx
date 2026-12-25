import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import en from "@/i18n/en.json";
import { setupTestI18n } from "@/test/i18nTestSetup";
import { SettingsScreen } from "../SettingsScreen";

const mockReplace = jest.fn();
const mockDelete = jest.fn();

jest.mock("expo-router", () => ({ useRouter: () => ({ push: jest.fn(), replace: mockReplace }) }));
jest.mock("@/services/actions", () => ({ deleteMyData: () => mockDelete(), signOutAll: jest.fn() }));
jest.mock("@/features/survey/startSurvey", () => ({ startSurvey: jest.fn() }));

beforeEach(async () => {
  jest.clearAllMocks();
  await setupTestI18n("en");
});

async function openSheet() {
  await render(<SettingsScreen />);
  await fireEvent.press(screen.getByText(en.settings.deleteData));
}

describe("delete my data on the settings screen", () => {
  it("deletes nothing when the parent cancels", async () => {
    await openSheet();
    await fireEvent.press(screen.getByText(en.settings.deleteSheet.cancel));
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("leaves the screen only after the deletion worked", async () => {
    mockDelete.mockResolvedValue(undefined);
    await openSheet();
    // The settings row and the confirm button share their wording; the button comes last.
    await fireEvent.press(screen.getAllByText(en.settings.deleteSheet.confirm).at(-1)!);
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/"));
    expect(mockDelete).toHaveBeenCalledTimes(1);
  });

  it("says so and stays when the deletion failed", async () => {
    mockDelete.mockRejectedValue(new Error("offline"));
    await openSheet();
    // The settings row and the confirm button share their wording; the button comes last.
    await fireEvent.press(screen.getAllByText(en.settings.deleteSheet.confirm).at(-1)!);
    expect(await screen.findByText(en.settings.deleteError)).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
