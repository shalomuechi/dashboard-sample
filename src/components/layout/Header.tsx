'use client';

import { Bell, Search, User } from 'lucide-react';
import styles from './Header.module.css';

export function Header() {
    return (
        <header className={styles.header}>
            <div className={styles.searchContainer}>
                <Search className={styles.searchIcon} />
                <input
                    type="text"
                    placeholder="検索..."
                    className={styles.searchInput}
                />
            </div>

            <div className={styles.actions}>
                <button className={styles.iconBtn}>
                    <Bell className={styles.icon} />
                    <span className={styles.badge} />
                </button>

                <div className={styles.profile}>
                    <div className={styles.avatar}>
                        <User className={styles.avatarIcon} />
                    </div>
                    <div className={styles.userInfo}>
                        <span className={styles.userName}>管理者 太郎</span>
                        <span className={styles.userRole}>システム管理者</span>
                    </div>
                </div>
            </div>
        </header>
    );
}
