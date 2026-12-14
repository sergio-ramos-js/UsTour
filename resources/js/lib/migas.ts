import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

export function migas(...pasos: BreadcrumbItem[]): {
    breadcrumbs: BreadcrumbItem[];
} {
    return {
        breadcrumbs: [{ title: 'Dashboard', href: dashboard() }, ...pasos],
    };
}
