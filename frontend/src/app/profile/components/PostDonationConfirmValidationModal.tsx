import React from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import {useTheme} from '@/src/context/ThemeContext';

interface PostDonationConfirmValidationModalProps {
    show: boolean;
    onHide: () => void;
    onConfirm: () => void;
}

/**
 * A modal that prompts the user to validate a recently submitted donation
 */
const PostDonationConfirmValidationModal: React.FC<PostDonationConfirmValidationModalProps> = ({
                                                                                                   show,
                                                                                                   onHide,
                                                                                                   onConfirm
                                                                                               }) => {
    const {isDarkMode} = useTheme();

    return (
        <Modal
            show={show}
            onHide={onHide}
            centered
            bg={isDarkMode ? 'dark' : 'light'}
            data-bs-theme={isDarkMode ? 'dark' : 'light'}
        >
            <Modal.Header
                closeButton
                className={isDarkMode ? 'bg-dark text-white' : 'bg-light text-dark'}
            >
                <Modal.Title>Donation Submitted</Modal.Title>
            </Modal.Header>
            <Modal.Body
                className={isDarkMode ? 'bg-dark text-white' : 'bg-light text-dark'}
            >
                <p>Your donation has been submitted successfully!</p>
                <p>Would you like to validate this donation now?</p>
            </Modal.Body>
            <Modal.Footer
                className={isDarkMode ? 'bg-dark text-white' : 'bg-light text-dark'}
            >
                <Button variant="secondary" onClick={onHide}>
                    No, not now
                </Button>
                <Button
                    onClick={onConfirm}
                    style={{
                        backgroundColor: isDarkMode ? '#2ecc71' : '#1e8449',
                        borderColor: isDarkMode ? '#2ecc71' : '#1e8449',
                        color: 'white'
                    }}
                >
                    Yes, validate now
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default PostDonationConfirmValidationModal; 