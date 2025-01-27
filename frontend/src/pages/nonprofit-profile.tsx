import { PendingReceipts } from '@/src/app/nonprofit-profile/components/PendingReceipts';
import { CompletedReceipts } from '@/src/app/nonprofit-profile/components/CompletedReceipts';
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import styles from '@/src/styles/NonProfitProfile.module.css';
import { NonProfitGuard } from '@/src/common/components/guards/NonProfitGuard';

const NonProfitProfile = () => {
    return (
        <NonProfitGuard>
            <div className={styles.container}>
                <Tabs defaultActiveKey="pending" className={styles.tabs}>
                    <Tab eventKey="pending" title="Pending Receipts">
                        <div className={styles.tabContent}>
                            <PendingReceipts />
                        </div>
                    </Tab>
                    <Tab eventKey="completed" title="Completed Receipts">
                        <div className={styles.tabContent}>
                            <CompletedReceipts />
                        </div>
                    </Tab>
                </Tabs>
            </div>
        </NonProfitGuard>
    );
};

export default NonProfitProfile; 