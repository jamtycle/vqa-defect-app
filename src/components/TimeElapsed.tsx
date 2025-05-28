import moment, { type Moment } from "moment";
import { useEffect, useState, type PropsWithChildren } from "react";

interface TimeElapsedProps extends PropsWithChildren {
    startTime: Moment;
}

export default function TimeElapsed(props: TimeElapsedProps) {
    const [now, setNow] = useState(moment());

    useEffect(() => {
        const interval = setInterval(() => setNow(moment()), 1000);
        return () => clearInterval(interval);
    }, []);

    const timeElapsed = (start: Moment) => {
        const diff = Math.floor(now.diff(start) / 1000);
        const hours = Math.floor(diff / 3600);
        const minutes = Math.floor((diff % 3600) / 60);
        const seconds = diff % 60;
        return `${hours}h ${minutes}m ${seconds}s`;
    };

    return <>{timeElapsed(props.startTime)}</>;
}
