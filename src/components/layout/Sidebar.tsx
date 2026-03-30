'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Landmark, BarChart3, Building2, BrainCircuit, Settings, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import styles from './Sidebar.module.css';

const navigation = [
    { name: 'キャッシュフロー', href: '/', icon: Landmark },
    { name: '事業別収支', href: '/business', icon: BarChart3 },
    { name: '拠点レポート', href: '/facilities', icon: Building2 },
    { name: 'AI経営分析', href: '/ai-analysis', icon: BrainCircuit },
    { name: '設定', href: '/settings', icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className={styles.sidebar}>
            <div className={styles.logo}>
                <div className={styles.logoIcon} />
                <span className={styles.logoText}>Shalom Corp.</span>
            </div>

            <nav className={styles.nav}>
                {navigation.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(styles.navItem, isActive && styles.active)}
                        >
                            <item.icon className={styles.icon} />
                            <span>{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className={styles.footer}>
                <button className={styles.logoutBtn}>
                    <LogOut className={styles.icon} />
                    <span>ログアウト</span>
                </button>
            </div>
        </aside>
    );
}
