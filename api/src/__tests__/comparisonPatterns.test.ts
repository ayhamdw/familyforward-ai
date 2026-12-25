import { buildFallbackPlan, scanText } from "@familyforward/shared";
import { allSurveys } from "./helpers/surveys";

const blocked = (text: string) => scanText(text, "t").some((h) => h.termId.includes(".pattern_"));

describe("comparison patterns", () => {
  it.each([
    "Your child is behind other kids.",
    "He is behind most children.",
    "She is behind her peers.",
    "Most children this age can already do this.",
    "Kids of her age usually count to ten.",
    "He talks less than other kids.",
    "Compared with other children, she is quiet.",
    "He should be speaking in sentences by now.",
    "By this age, a child should point at things.",
    "Su hija va rezagada respecto a las demás niñas.",
    "Los niños de su edad ya cuentan.",
    "Habla menos que otros niños.",
    "A su edad ya debería hablar mejor.",
    "Debería caminar solo a estas alturas.",
    "في عمره يجب أن يتكلم أفضل من ذلك.",
    "الأطفال في عمرها يعرفون الألوان.",
    "هو أقل من باقي الأطفال.",
    "يجب أن يمشي وحده حتى الآن.",
  ])("blocks %s", (text) => {
    expect(blocked(text)).toBe(true);
  });

  it.each([
    "Stay with your child and keep other children's toys out of the way.",
    "You should be close by the whole time.",
    "Stop now if your child is tired.",
    "Pick a toy that is right for this age.",
    "Stand behind the other chair.",
    "Deberían sentarse juntos en el suelo.",
    "Juegue con otros niños si quiere.",
    "يجب أن تبقى قريبًا من طفلك.",
    "العب مع الأطفال الآخرين إذا أحببت.",
  ])("leaves %s alone", (text) => {
    expect(scanText(text, "t")).toEqual([]);
  });

  it("finds nothing in any ready-made plan", () => {
    const hits = allSurveys().flatMap((survey) => {
      const plan = buildFallbackPlan(survey);
      return [plan.summary, plan.closing, ...plan.checkIn, ...plan.days.flatMap((d) => Object.values(d.activity).flat().map(String))]
        .flatMap((text) => scanText(text, "t"));
    });
    expect(hits).toEqual([]);
  });
});
