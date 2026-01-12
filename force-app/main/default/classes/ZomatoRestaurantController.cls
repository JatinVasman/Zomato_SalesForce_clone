public with sharing class ZomatoRestaurantController {

    /**
     * Retrieves restaurants based on city and optional filters.
     * @param city The city to filter restaurants by
     * @param isVeg Optional filter for vegetarian restaurants
     * @param isTop Optional filter for top collection restaurants
     * @return List of Restaurant__c records matching the criteria
     */
    @AuraEnabled(cacheable=true)
    public static List<Restaurant__c> getRestaurants(
        String city,
        Boolean isVeg,
        Boolean isTop
    ) {
        String baseQuery =
            'SELECT Id, Name, City__c, Location__c, Rating__c, ' +
            'Is_Veg__c, Is_Top_Collection__c, Collection_Label__c, Image_URL__c ' +
            'FROM Restaurant__c WHERE City__c = :city';

        if (isVeg != null) {
            baseQuery += ' AND Is_Veg__c = :isVeg';
        }

        if (isTop != null) {
            baseQuery += ' AND Is_Top_Collection__c = :isTop';
        }

        baseQuery += ' ORDER BY Rating__c DESC';

        return Database.query(baseQuery);
    }

    /**
     * Retrieves unique collection labels for a given city.
     * @param city The city to filter collections by
     * @return List of collection label strings
     */
    @AuraEnabled(cacheable=true)
    public static List<String> getTopCollections(String city) {
        List<String> labels = new List<String>();

        for (AggregateResult ar : [
            SELECT Collection_Label__c label
            FROM Restaurant__c
            WHERE City__c = :city
              AND Is_Top_Collection__c = TRUE
              AND Collection_Label__c != NULL
            GROUP BY Collection_Label__c
            ORDER BY Collection_Label__c
        ]) {
            labels.add((String) ar.get('label'));
        }

        return labels;
    }
}
