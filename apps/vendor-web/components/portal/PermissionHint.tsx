import { FormNotice } from "@/components/common/FormNotice";

export function PermissionHint() {
  return (
    <FormNotice tone="info" title="Permission hints only">
      Permissions shown here are UI guidance for the preview. Backend role-based access control is not enforced by
      this frontend.
    </FormNotice>
  );
}
