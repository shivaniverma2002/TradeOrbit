import { FormNotice } from "@/components/common/FormNotice";

export function ProductSaveNotice({ saved, isEdit }: Readonly<{ saved: boolean; isEdit: boolean }>) {
  if (!saved) {
    return null;
  }

  return (
    <FormNotice tone="success" title={isEdit ? "Sample product updated" : "Sample product created"}>
      The product list now reflects this local draft. No API call, publish action or moderation workflow was performed.
    </FormNotice>
  );
}
