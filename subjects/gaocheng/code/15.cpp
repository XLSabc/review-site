// 15　逐个输出字符并求长度
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int main(){
    char s[80];
    cin.getline(s,80);
    char *p=s;
    while(*p!='\0'){
        cout<<*p<<" ";
        ++p;
    }
    cout<<p-s;
    return 0;
}
