public with sharing class ZomatoCityController {

    /**
     * Retrieves all unique cities from the Restaurant__c object.
     * @return List of city names sorted alphabetically
     */
    @AuraEnabled(cacheable=true)
    public static List<String> getCities() {
        List<String> cities = new List<String>();

        for (AggregateResult ar : [
            SELECT City__c city
            FROM Restaurant__c
            WHERE City__c != NULL
            GROUP BY City__c
            ORDER BY City__c
        ]) {
            cities.add((String) ar.get('city'));
        }

        return cities;
    }
}
