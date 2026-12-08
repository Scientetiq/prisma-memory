// The origin lines of a record: written by a call from outside (contracts/edge/calls.md 14), meant for a shared space the
// open-data check kept it out of (11).
export const RECORD_ORIGIN = {
    writtenFromOutside: (program: string | null): string => (program ? `Written from outside by ${program}.` : "Written from outside by an agent."),
    intendedSpace: (space: string): string => `Meant for “${space}”. The open-data check found something in it, so it was saved here as closed: colleagues and agents do not see it.`,
};
