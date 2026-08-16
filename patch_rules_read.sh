#!/bin/bash
sed -i "s/allow read: if isValidId(tenantId) && (resource.data.status == 'published' || hasRole(tenantId, \['admin', 'institution_admin', 'editor', 'publisher'\]));/allow read: if isValidId(tenantId);/g" firestore.rules
