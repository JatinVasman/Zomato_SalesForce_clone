import { LightningElement, api } from 'lwc';
import initiatePayment from '@salesforce/apex/BulkPePaymentService.initiatePayment';
import generateReferenceId from '@salesforce/apex/BulkPePaymentService.generateReferenceId';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class CheckoutPage extends LightningElement {
    @api cart = [];

    customerName = '';
    phoneNumber = '';
    email = '';
    address = '';
    upiId = '';
    
    isProcessing = false;
    paymentDetails = null; // Add this to store payment response
    showPaymentDetails = false; // Add this to control modal visibility

    handleNameChange(event) {
        this.customerName = event.target.value;
    }

    handlePhoneChange(event) {
        this.phoneNumber = event.target.value;
    }

    handleEmailChange(event) {
        this.email = event.target.value;
    }

    handleAddressChange(event) {
        this.address = event.target.value;
    }

    handleUpiChange(event) {
        this.upiId = event.target.value;
    }

    handleBackToMenu() {
        this.dispatchEvent(new CustomEvent('backtomenu'));
    }

    async handlePayNow() {
        // Validate form - UPI is optional
        if (!this.customerName || !this.phoneNumber || !this.email || !this.address) {
            this.showToast('Error', 'Please fill in all required fields (Name, Phone, Email, Address)', 'error');
            return;
        }

        // Basic email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(this.email)) {
            this.showToast('Error', 'Please enter a valid email address', 'error');
            return;
        }

        // Basic phone validation (10 digits)
        const phonePattern = /^\d{10}$/;
        if (!phonePattern.test(this.phoneNumber.replace(/\s/g, ''))) {
            this.showToast('Error', 'Please enter a valid 10-digit phone number', 'error');
            return;
        }

        if (!this.hasItems) {
            this.showToast('Error', 'Your cart is empty', 'error');
            return;
        }

        this.isProcessing = true;
        console.log('=== Starting Payment Process ===');

        try {
            // Generate reference ID
            console.log('Step 1: Generating reference ID...');
            const referenceId = await generateReferenceId();
            console.log('Reference ID generated:', referenceId);
            
            // Prepare payment request
            const paymentRequest = {
                amount: this.totalAmount,
                paymentMode: 'UPI',
                referenceId: referenceId,
                transactionNote: `Zomato order - ${this.itemCount} items`,
                beneficiaryName: this.customerName,
                upi: this.upiId || ''
            };
            
            console.log('Step 2: Initiating payment with request:', JSON.stringify(paymentRequest, null, 2));
            
            // Initiate payment
            const result = await initiatePayment(paymentRequest);
            
            console.log('Step 3: Payment API Response:', JSON.stringify(result, null, 2));

            // Store payment details for display
            this.paymentDetails = {
                referenceId: referenceId,
                amount: this.totalAmount,
                statusCode: result.statusCode,
                message: result.message,
                success: result.success,
                rawResponse: JSON.stringify(result, null, 2),
                timestamp: new Date().toLocaleString()
            };

            if (result.success && result.statusCode === 200) {
                console.log('✓ Payment successful!');
                this.showPaymentDetails = true;
                this.showToast('Success', `Payment processed! Reference: ${referenceId}`, 'success');
                
                // Dispatch success event
                this.dispatchEvent(new CustomEvent('placeorder', {
                    detail: {
                        customer: {
                            name: this.customerName,
                            phone: this.phoneNumber,
                            email: this.email,
                            address: this.address
                        },
                        cart: this.cart,
                        total: this.totalAmount,
                        paymentReference: referenceId,
                        paymentStatus: 'SUCCESS',
                        apiResponse: result
                    }
                }));
            } else {
                console.error('✗ Payment failed with response:', result);
                this.showPaymentDetails = true;
                throw new Error(`Payment failed - Status: ${result.statusCode}, Message: ${result.message || 'Unknown error'}`);
            }

        } catch (error) {
            console.error('=== Payment Error ===');
            console.error('Error type:', error.constructor.name);
            console.error('Error message:', error.message);
            console.error('Error body:', error.body);
            console.error('Full error:', error);
            
            this.showToast('Payment Failed', 
                `Error: ${error.body?.message || error.message || 'An error occurred during payment'}. Check console for details.`, 
                'error');
        } finally {
            this.isProcessing = false;
            console.log('=== Payment Process Complete ===');
        }
    }

    handleClosePaymentDetails() {
        this.showPaymentDetails = false;
    }

    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant
        });
        this.dispatchEvent(event);
    }

    handleRemoveItem(event) {
        const id = event.target.dataset.id;
        this.dispatchEvent(new CustomEvent('removeitem', {
            detail: { id }
        }));
    }

    handleIncreaseQty(event) {
        const id = event.target.dataset.id;
        this.dispatchEvent(new CustomEvent('increaseqty', {
            detail: { id }
        }));
    }

    handleDecreaseQty(event) {
        const id = event.target.dataset.id;
        this.dispatchEvent(new CustomEvent('decreaseqty', {
            detail: { id }
        }));
    }

    get cartWithTotals() {
        return this.cart.map(item => ({
            ...item,
            itemTotal: item.price * item.quantity,
            vegClass: item.isVeg ? 'veg-badge' : 'nonveg-badge',
            vegLabel: item.isVeg ? 'VEG' : 'NON-VEG'
        }));
    }

    get totalAmount() {
        return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    get hasItems() {
        return this.cart && this.cart.length > 0;
    }

    get itemCount() {
        return this.cart.reduce((sum, item) => sum + item.quantity, 0);
    }
}
