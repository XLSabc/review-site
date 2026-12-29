// 23　找到字符后，返回地址还是返回内容
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
char *searchChar(char s[],char ch){
    for(int i=0;s[i]!=0;++i)
        if(s[i]==ch) return s+i;
    return nullptr;
}
void showSuffix(char s[],char ch){
    char *p=searchChar(s,ch);
    if(p!=nullptr) cout<<p;
    else cout<<"Not found";
}
int main(){
    char s[]="banana";
    showSuffix(s,'n');
    cout<<" ";
    showSuffix(s,'z');
    return 0;
}
