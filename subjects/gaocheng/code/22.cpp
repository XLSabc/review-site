// 22　字符数组传进函数，为什么能改到原串
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
void copyText(const char from[],char to[]){
    int i=0;
    while(from[i]!=0){
        to[i]=from[i];
        ++i;
    }
    to[i]=0;
}
int main(){
    char t[20]="abcdef";
    copyText("hi",t);
    cout<<t;
    copyText("",t);
    cout<<strlen(t);
    return 0;
}
