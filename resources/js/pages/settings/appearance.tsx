import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/appearance-tabs';
import Heading from '@/components/heading';
import { migas } from '@/lib/migas';
import { edit as editAppearance } from '@/routes/appearance';
import { edit as editPerfil } from '@/routes/profile';

export default function Appearance() {
    return (
        <>
            <Head title="Appearance settings" />

            <h1 className="sr-only">Appearance settings</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Appearance settings"
                    description="Update the appearance settings for your account"
                />
                <AppearanceTabs />
            </div>
        </>
    );
}

Appearance.layout = migas(
    { title: 'Ajustes', href: editPerfil() },
    { title: 'Apariencia', href: editAppearance() },
);
