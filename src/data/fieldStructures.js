import { supabase } from "../lib/supabaseClient";

export async function loadFieldStructure(fieldId, { includeTrial = true } = {}) {
  const [{ data: field, error: fieldError }, { data: topics, error: topicsError }] =
    await Promise.all([
      supabase.from("fields").select("id, title").eq("id", fieldId).single(),
      supabase
        .from("topics")
        .select("id, title, sort_order, is_free")
        .eq("field_id", fieldId)
        .order("sort_order"),
    ]);

  if (fieldError) throw fieldError;
  if (topicsError) throw topicsError;

  return {
    id: field.id,
    title: field.title,
    type: "root",
    description: `Zgjidh kuizin provë ose një temë të ${field.title.toLocaleLowerCase("sq-AL")}.`,
    children: [
      ...(includeTrial ? [{
        id: `${fieldId}-trial`,
        title: "Kuizi provë · 50 pyetje",
        type: "trial",
        fieldId,
        description: "Provo 50 pyetje nga tema e parë e kësaj fushe.",
      }] : []),
      {
        id: `${fieldId}-exam`,
        title: "Provimi i plotë",
        type: "exam",
        fieldId,
        description: "Simulo provimin me 50 pyetje të rastësishme nga fusha.",
      },
      {
        id: `${fieldId}-topics`,
        title: "Temat",
        type: "folder",
        description: "Zgjidh një temë për të praktikuar pyetjet e saj.",
        children: topics.map((topic, index) => ({
          id: topic.id,
          title: topic.title,
          type: "lesson",
          fieldId,
          topicId: topic.id,
          isFree: index === 0,
          sortOrder: topic.sort_order,
          description: topic.is_free
            ? "Kapitull falas për përdoruesit e regjistruar."
            : "Kapitull i përfshirë me akses të plotë.",
        })),
      },
    ],
  };
}
