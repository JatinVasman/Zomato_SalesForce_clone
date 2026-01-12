public with sharing class BulkPePaymentService {
    
    private static final String BULKPE_ENDPOINT = 'https://api.bulkpe.in/client/initiatepayout';
    private static final String API_KEY = 'aWSVQNyt+z3IiJHV+YX9Ugv1CaEbq7YCtaXr0hBgw3AsXw8y684EoTwb2jni6KQyN2lHQ2rEtOOLj++OcWUOTA=='; // TODO: Replace with actual key or use Named Credential
    
    @AuraEnabled
    public static Map<String, Object> initiatePayment(
        Decimal amount,
        String paymentMode,
        String referenceId,
        String transactionNote,
        String beneficiaryName,
        String upi
    ) {
        try {
            HttpRequest req = new HttpRequest();
            req.setEndpoint(BULKPE_ENDPOINT);
            req.setMethod('POST');
            req.setHeader('Content-Type', 'application/json');
            req.setHeader('Authorization', 'Bearer ' + API_KEY);
            
            Map<String, Object> payload = new Map<String, Object>{
                'amount' => amount,
                'account_number' => '',
                'payment_mode' => paymentMode,
                'reference_id' => referenceId,
                'transcation_note' => transactionNote,
                'beneficiaryName' => beneficiaryName,
                'ifsc' => '',
                'upi' => upi != null ? upi : ''
            };
            
            req.setBody(JSON.serialize(payload));
            req.setTimeout(120000);
            
            Http http = new Http();
            HttpResponse res = http.send(req);
            
            Map<String, Object> response = new Map<String, Object>();
            response.put('statusCode', res.getStatusCode());
            response.put('success', res.getStatusCode() == 200);
            
            if (res.getBody() != null && res.getBody() != '') {
                response.put('body', JSON.deserializeUntyped(res.getBody()));
            }
            
            return response;
            
        } catch (Exception e) {
            throw new AuraHandledException('Payment failed: ' + e.getMessage());
        }
    }
    
    @AuraEnabled
    public static String generateReferenceId() {
        return 'ZOMATO_' + String.valueOf(DateTime.now().getTime());
    }
}
