import { Clock, CheckCircle, XCircle } from 'lucide-react';
export const STATUS_CONFIG = {
pending: {
    label: 'Pending',
    color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    dot: 'bg-yellow-400',
    icon: Clock,
},
accepted: {
    label: 'Accepted',
    color: 'bg-green-100 text-green-700 border-green-200',
    dot: 'bg-green-400',
    icon: CheckCircle,
},
rejected: {
    label: 'Rejected',
    color: 'bg-red-100 text-red-700 border-red-200',
    dot: 'bg-red-400',
    icon: XCircle,
},
withdrawn: {
    label: 'Withdrawn',
    color: 'bg-gray-100 text-gray-700 border-gray-200',
    dot: 'bg-gray-400',
    icon: XCircle,
},
};

export const STATUS_LABELS = {
open: 'Open',
in_progress: 'In Progress',
closed: 'Closed',
}