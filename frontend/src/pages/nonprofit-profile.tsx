import { PendingReceipts } from '@/src/app/nonprofit-profile/components/PendingReceipts';
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import styles from '@/src/styles/NonProfitProfile.module.css';
import { NonProfitGuard } from '@/src/common/components/guards/NonProfitGuard';

const NonProfitProfile = () => {
    return (
        <NonProfitGuard>
            <div className={styles.container}>
                <Tabs defaultActiveKey="receipts" className={styles.tabs}>
                    <Tab eventKey="receipts" title="Pending Receipts">
                        <div className={styles.tabContent}>
                            <PendingReceipts />
                        </div>
                    </Tab>
                </Tabs>
            </div>
        </NonProfitGuard>
    );
};

export default NonProfitProfile; 