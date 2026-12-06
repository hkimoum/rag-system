export default function ChatHeader() {
    return (
        <div className="flex items-start justify-between gap-4 px-4 lg:px-[20%] pt-8 pb-4">
            <div className="flex flex-col gap-1">
                <div className="font-medium">New Thread</div>
                <div className="text-sm text-muted-foreground">Ask the agent to change your code.</div>
            </div>
        </div>
    );
}
