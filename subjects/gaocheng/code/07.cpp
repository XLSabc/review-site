// 07　复制字符串，结束符写在哪里
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int main(){
    char s[100],t[100]="abcdef";
    cin.getline(s,100);
    int i=0;
    while(s[i]!='\0'){
        t[i]=s[i];
        ++i;
    }
    t[i]='\0';
    cout<<t;
    return 0;
}
