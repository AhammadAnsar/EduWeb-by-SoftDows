#!/bin/bash
sed -i 's/ && request.auth.token.email_verified == true//g' firestore.rules
