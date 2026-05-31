export async function main(
  dry_run: boolean,
  plan_output: { step: string; plan_file: string; status: string }
) {
  // This step's result is ignored — the stop_after_if on this module
  // halts the flow when dry_run=true before tf_apply runs.
  return {
    dry_run,
    plan_file: plan_output.plan_file,
    proceeding_to_apply: !dry_run,
  };
}
