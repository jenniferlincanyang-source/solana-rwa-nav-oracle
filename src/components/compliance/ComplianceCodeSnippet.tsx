'use client';

import CodeBlock from '@/components/shared/CodeBlock';
import { TRANSFER_HOOK_CODE } from '@/lib/code-snippets';

export default function ComplianceCodeSnippet() {
  return (
    <div>
      <h4 className="mb-4 font-semibold text-gray-200">Transfer Hook Program Code</h4>
      <CodeBlock code={TRANSFER_HOOK_CODE} title="compliance_hook/src/lib.rs — transfer_hook()" />
    </div>
  );
}
