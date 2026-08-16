#!/bin/bash
sed -i '/{\/\* Quick RBAC Role Selection for testing \*\/}/,/<div className="text-center pt-2">/c\            <div className="text-center pt-2">' src/pages/admin/AdminLoginPage.tsx
