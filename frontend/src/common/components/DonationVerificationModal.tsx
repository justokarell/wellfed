import React from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import { DonationHistory } from '@/src/app/profile/types/DonationHistoryType';
import DonationConfirmationForm from '../forms/DonationConfirmationForm';

interface DonationVerificationModalProps {
    show: boolean;
    onHide: () => void;
    donation: DonationHistory;
    displayName: string;
}

const DonationVerificationModal: React.FC<DonationVerificationModalProps> = (props) => {
    return (
        <Modal
            {...props}
            size="lg"
            aria-labelledby="contained-modal-title-vcenter"
            centered
        >
            <Modal.Header closeButton>
                <Modal.Title id="contained-modal-title-vcenter">
                    Donation Verification
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <DonationConfirmationForm
                    donation={props.donation}
                    displayName={props.displayName}
                />
            </Modal.Body>
            <Modal.Footer>
                <Button onClick={props.onHide}>Close</Button>
            </Modal.Footer>
        </Modal>
    );
};

export default DonationVerificationModal; 