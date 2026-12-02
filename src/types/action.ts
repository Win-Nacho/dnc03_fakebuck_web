/** What a form's Server Action returns to the client. */
export type ActionResult =
  | { ok: true }
  | {
      ok: false;
      /** Errors to show under a field, keyed by field name. */
      fieldErrors?: Record<string, string>;
      /** An error that belongs to no single field, shown in an Alert atop the form. */
      formError?: string;
    };
