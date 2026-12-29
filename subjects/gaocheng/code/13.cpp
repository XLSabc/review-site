// 13　遍历数组后，为什么要让 p 回到开头
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int main(){
    int a[3],*p=a;
    for(int i=0;i<3;++i)
        cin>>*p++;
    p=a;
    for(int i=0;i<3;++i)
        cout<<*(p+i)<<" ";
    cout<<p-a;
    return 0;
}
