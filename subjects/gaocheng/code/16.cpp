// 16　字母在前，数字在后，次序不乱
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int main(){
    char s[30],s1[30],s2[30];
    cin.getline(s,30);
    char *p=s,*p1=s1,*p2=s2;
    while(*p){
        if(*p>='0' && *p<='9')
            *p2++=*p;
        else *p1++=*p;
        ++p;
    }
    *p1=0;
    *p2=0;
    strcat(s1,s2);
    cout<<s1;
    return 0;
}
